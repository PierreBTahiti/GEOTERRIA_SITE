<?php
/**
 * GéoTerria - Gestionnaire de formulaire de contact sécurisé
 * 
 * Mesures de sécurité:
 * - Honeypot (champ caché)
 * - Rate limiting (IP + délai minimum)
 * - Validation côté serveur
 * - Sanitization des données
 * - Protection contre les injections
 * - Gestion des fichiers sécurisée
 */

// Configuration
define('HONEYPOT_FIELD', 'website'); // Champ caché attendu (vide)
define('MIN_SUBMISSION_TIME', 2); // Délai minimum en secondes
define('MAX_SUBMISSION_TIME', 300); // Délai maximum (5 min)
define('RATE_LIMIT_ATTEMPTS', 5); // Nombre de tentatives maximum
define('RATE_LIMIT_WINDOW', 3600); // Fenêtre temporelle (1 heure)
define('MAX_ATTACHMENTS_SIZE', 6 * 1024 * 1024); // 6 Mo au total avant encodage
define('ALLOWED_MIME_TYPES', ['application/pdf', 'image/jpeg', 'image/png']);
define('UPLOAD_DIR', sys_get_temp_dir() . '/geoterria_uploads/'); // Répertoire temporaire
define('ADMIN_EMAIL', 'contact@geoterria.com'); // Email de réception ADMIN
define('ADMIN_NAME', 'GéoTerria'); // Nom du destinataire admin

// En-têtes de sécurité
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

if ($_SERVER['REQUEST_METHOD'] === 'GET' && ($_GET['init'] ?? '') === '1') {
    session_start();
    $_SESSION['form_submission_time'] = time();
    header('Cache-Control: no-store');
    exit(json_encode(['success' => true]));
}

// Accepter uniquement POST pour les demandes
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit(json_encode(['error' => 'Méthode non autorisée']));
}

// Fonction de réponse JSON
function respond($success, $message) {
    http_response_code($success ? 200 : 400);
    exit(json_encode(['success' => $success, 'message' => $message]));
}

if (empty($_POST) && empty($_FILES) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    respond(false, 'Envoi vide ou trop volumineux pour le serveur. Réduisez les fichiers et réessayez.');
}

// 1. VÉRIFICATION DU HONEYPOT (sécurité contre les bots)
if (!isset($_POST[HONEYPOT_FIELD]) || $_POST[HONEYPOT_FIELD] !== '') {
    // Silencieusement faux positif (le bot pense avoir réussi)
    respond(true, 'Merci pour votre message. Nous vous contacterons rapidement.');
}

// 2. VÉRIFICATION DU RATE LIMITING (protection contre les abus)
$client_ip = $_SERVER['REMOTE_ADDR'];
$rate_limit_key = 'ratelimit_' . md5($client_ip);
$cache_file = sys_get_temp_dir() . '/' . $rate_limit_key . '.json';

$rate_data = [];
if (file_exists($cache_file)) {
    $rate_data = json_decode(file_get_contents($cache_file), true) ?: [];
}

// Nettoyer les anciens enregistrements (> 1 heure)
$rate_data = array_filter($rate_data, function($timestamp) {
    return time() - $timestamp < RATE_LIMIT_WINDOW;
});

if (count($rate_data) >= RATE_LIMIT_ATTEMPTS) {
    respond(false, 'Trop de tentatives. Veuillez réessayer dans quelques minutes.');
}

// Vérifier le délai minimum (session timeout)
if (!isset($_SESSION)) {
    session_start();
}

if (!isset($_SESSION['form_submission_time'])) {
    respond(false, 'Le formulaire n’a pas été initialisé. Actualisez la page et réessayez.');
}

$submission_duration = time() - $_SESSION['form_submission_time'];
if ($submission_duration < MIN_SUBMISSION_TIME || $submission_duration > MAX_SUBMISSION_TIME) {
    respond(false, 'Délai invalide. Actualisez la page et réessayez.');
}

// 3. VALIDATION ET SANITIZATION DES DONNÉES
$required_fields = ['location', 'billing_address', 'name', 'email', 'phone', 'consent'];
$errors = [];

// Vérifier les champs obligatoires
foreach ($required_fields as $field) {
    if (!isset($_POST[$field]) || !is_string($_POST[$field]) || trim($_POST[$field]) === '') {
        $errors[] = "Le champ '$field' est obligatoire";
    }
}

$billing_party = $_POST['billing_party'] ?? '';
if (!is_string($billing_party) || !in_array($billing_party, ['self', 'other'], true)) {
    $errors[] = 'Veuillez indiquer qui sera facturé';
} elseif ($billing_party === 'other' && (!isset($_POST['billing_name']) || !is_string($_POST['billing_name']) || trim($_POST['billing_name']) === '')) {
    $errors[] = 'Le nom du client à facturer est obligatoire';
}
foreach (['company', 'billing_name', 'billing_company'] as $field) {
    if (isset($_POST[$field]) && !is_string($_POST[$field])) {
        $errors[] = "Le champ '$field' est invalide";
    }
}

// Email valide
if (isset($_POST['email']) && is_string($_POST['email']) && $_POST['email'] !== '') {
    if (!filter_var($_POST['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Email invalide';
    }
    // Vérifier qu'il ne contient pas d'injections (injection header)
    if (strpos($_POST['email'], "\n") !== false || strpos($_POST['email'], "\r") !== false) {
        $errors[] = 'Email suspecte';
    }
}

// Téléphone (format basique)
if (isset($_POST['phone']) && is_string($_POST['phone']) && $_POST['phone'] !== '') {
    if (!preg_match('/^[\d\s+\-()]+$/', $_POST['phone'])) {
        $errors[] = 'Téléphone invalide';
    }
}

// Consentement
if (empty($_POST['consent']) || $_POST['consent'] !== 'on') {
    $errors[] = 'Vous devez accepter la politique de confidentialité';
}

if (!empty($errors)) {
    respond(false, implode(', ', $errors));
}

// 4. TRAITEMENT DES FICHIERS
$uploaded_files = [];
$has_documents = !empty($_POST['no_documents']) ? false : true;

if ($has_documents && !empty($_FILES['attachments'])) {
    $attachments = $_FILES['attachments'];
    
    // Gérer plusieurs fichiers (si name="attachments[]")
    if (!is_array($attachments['name'])) {
        $attachments = [
            'name' => [$attachments['name']],
            'type' => [$attachments['type']],
            'tmp_name' => [$attachments['tmp_name']],
            'size' => [$attachments['size']],
            'error' => [$attachments['error']]
        ];
    }

    foreach ($attachments['error'] as $error) {
        if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
            respond(false, 'Un fichier dépasse la limite autorisée par le serveur.');
        }
    }

    if (array_sum($attachments['size']) > MAX_ATTACHMENTS_SIZE) {
        respond(false, 'Les pièces jointes ne doivent pas dépasser 6 Mo au total.');
    }

    // Créer le répertoire s'il n'existe pas
    if (!is_dir(UPLOAD_DIR)) {
        mkdir(UPLOAD_DIR, 0755, true);
    }

    foreach ($attachments['name'] as $key => $filename) {
        if ($attachments['error'][$key] === UPLOAD_ERR_NO_FILE) {
            continue;
        }

        if ($attachments['error'][$key] !== UPLOAD_ERR_OK) {
            $errors[] = "Erreur lors de l'upload du fichier: code {$attachments['error'][$key]}";
            continue;
        }

        if (!in_array($attachments['type'][$key], ALLOWED_MIME_TYPES)) {
            $errors[] = 'Type de fichier non autorisé (PDF, JPG, PNG uniquement)';
            continue;
        }

        // Vérifier la signature du fichier (magic bytes)
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime_type = finfo_file($finfo, $attachments['tmp_name'][$key]);
        finfo_close($finfo);

        if (!in_array($mime_type, ALLOWED_MIME_TYPES)) {
            $errors[] = 'Contenu du fichier invalide';
            continue;
        }

        // Générer un nom de fichier sécurisé
        $ext = pathinfo($filename, PATHINFO_EXTENSION);
        $safe_filename = uniqid('geoterria_', true) . '.' . preg_replace('/[^a-z0-9]/', '', strtolower($ext));
        $upload_path = UPLOAD_DIR . $safe_filename;

        // Déplacer le fichier
        if (move_uploaded_file($attachments['tmp_name'][$key], $upload_path)) {
            $uploaded_files[] = [
                'original' => basename($filename),
                'path' => $upload_path,
                'size' => $attachments['size'][$key],
                'mime' => $mime_type
            ];
        } else {
            $errors[] = 'Erreur lors de la sauvegarde du fichier';
        }
    }
}

if (empty($uploaded_files) && ($_POST['no_documents'] ?? '') !== 'on') {
    $errors[] = 'Ajoutez au moins un document ou indiquez que vous n’en avez pas';
}

if (!empty($errors)) {
    respond(false, implode(', ', $errors));
}

// 5. DONNÉES SANITIZÉES
$data = [
    'profile' => sanitize_text($_POST['profile'] ?? ''),
    'profile_other' => sanitize_text($_POST['profile_other'] ?? ''),
    'need' => sanitize_text($_POST['need'] ?? ''),
    'need_other' => sanitize_text($_POST['need_other'] ?? ''),
    'status' => sanitize_text($_POST['status'] ?? ''),
    'status_other' => sanitize_text($_POST['status_other'] ?? ''),
    'location' => sanitize_text($_POST['location'] ?? ''),
    'billing_address' => sanitize_text($_POST['billing_address'] ?? ''),
    'name' => sanitize_text($_POST['name'] ?? ''),
    'company' => sanitize_text($_POST['company'] ?? ''),
    'billing_party' => $billing_party,
    'billing_name' => $billing_party === 'other' ? sanitize_text($_POST['billing_name'] ?? '') : sanitize_text($_POST['name'] ?? ''),
    'billing_company' => $billing_party === 'other' ? sanitize_text($_POST['billing_company'] ?? '') : sanitize_text($_POST['company'] ?? ''),
    'email' => strtolower(trim($_POST['email'] ?? '')),
    'phone' => sanitize_text($_POST['phone'] ?? ''),
    'message' => sanitize_text($_POST['message'] ?? ''),
    'submitted_at' => date('Y-m-d H:i:s'),
    'ip_address' => $client_ip,
    'files' => $uploaded_files,
    'no_documents' => !$has_documents
];

// 6. ENVOYER L'EMAIL À L'ADMIN
$email_body_admin = format_email_admin($data);
$admin_content_type = 'text/html; charset=UTF-8';
if (!empty($uploaded_files)) {
    $boundary = 'geoterria_' . bin2hex(random_bytes(16));
    $admin_content_type = 'multipart/mixed; boundary="' . $boundary . '"';
    $multipart = "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n";
    $multipart .= chunk_split(base64_encode($email_body_admin)) . "\r\n";
    $extensions = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png'];
    foreach ($uploaded_files as $index => $file) {
        $contents = file_get_contents($file['path']);
        if ($contents === false) {
            respond(false, 'Impossible de lire une pièce jointe. Veuillez réessayer.');
        }
        $filename = 'document-' . ($index + 1) . '.' . $extensions[$file['mime']];
        $multipart .= "--$boundary\r\nContent-Type: {$file['mime']}; name=\"$filename\"\r\n";
        $multipart .= "Content-Disposition: attachment; filename=\"$filename\"\r\nContent-Transfer-Encoding: base64\r\n\r\n";
        $multipart .= chunk_split(base64_encode($contents)) . "\r\n";
    }
    $email_body_admin = $multipart . "--$boundary--\r\n";
}
$headers_admin = [
    'From' => 'noreply@' . preg_replace('/www\./', '', $_SERVER['HTTP_HOST']),
    'Reply-To' => $data['email'],
    'MIME-Version' => '1.0',
    'Content-Type' => $admin_content_type,
    'X-Priority' => '2',
    'X-MSMail-Priority' => 'High'
];

$headers_admin_string = '';
foreach ($headers_admin as $key => $value) {
    $headers_admin_string .= $key . ': ' . $value . "\r\n";
}

$email_sent_admin = mail(
    ADMIN_EMAIL,
    '[GéoTerria] Nouvelle demande de contact de ' . $data['name'],
    $email_body_admin,
    $headers_admin_string
);

// 7. ENVOYER L'EMAIL DE CONFIRMATION AU CLIENT
$email_body_client = format_email_client($data);
$headers_client = [
    'From' => 'noreply@' . preg_replace('/www\./', '', $_SERVER['HTTP_HOST']),
    'Reply-To' => ADMIN_EMAIL,
    'Content-Type' => 'text/html; charset=UTF-8',
    'X-Priority' => '3',
    'X-MSMail-Priority' => 'Normal'
];

$headers_client_string = '';
foreach ($headers_client as $key => $value) {
    $headers_client_string .= $key . ': ' . $value . "\r\n";
}

$email_sent_client = mail(
    $data['email'],
    'Confirmation de votre demande auprès de GéoTerria',
    $email_body_client,
    $headers_client_string
);

if (!$email_sent_admin) {
    respond(false, 'Erreur lors de l\'envoi du message. Veuillez réessayer ou contactez-nous directement.');
}

// 8. SAUVEGARDER DANS UN LOG (optionnel, pour archivage)
$log_file = sys_get_temp_dir() . '/geoterria_submissions.jsonl';
file_put_contents($log_file, json_encode($data) . "\n", FILE_APPEND);

// 9. METTRE À JOUR LE RATE LIMITING
$rate_data[time()] = time();
file_put_contents($cache_file, json_encode($rate_data));

// 10. RÉINITIALISER LA SESSION
$_SESSION['form_submission_time'] = time();

// 11. RÉPONSE DE SUCCÈS
respond(true, 'Merci! Votre demande a été envoyée avec succès. Un email de confirmation vous a été envoyé, et nous vous contacterons très rapidement.');

// ============================================
// FONCTIONS UTILITAIRES
// ============================================

function sanitize_text($text) {
    // Trimmer, supprimer les caractères de contrôle
    $text = trim($text);
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $text);
    // Échapper pour l'email (prévenir les injections header)
    return strtr($text, ["\r" => '', "\n" => ' ']);
}

function format_email($data) {
    $output = "=== NOUVELLE DEMANDE DE CONTACT ===\n\n";
    
    $output .= "PROFIL\n";
    $output .= "------\n";
    $output .= "Profil: " . ($data['profile'] ?: 'Non spécifié') . "\n";
    if ($data['profile_other']) $output .= "  → Détail: " . $data['profile_other'] . "\n";
    
    $output .= "\nPROJET\n";
    $output .= "------\n";
    $output .= "Besoin: " . ($data['need'] ?: 'Non spécifié') . "\n";
    if ($data['need_other']) $output .= "  → Détail: " . $data['need_other'] . "\n";
    $output .= "Avancement: " . ($data['status'] ?: 'Non spécifié') . "\n";
    if ($data['status_other']) $output .= "  → Détail: " . $data['status_other'] . "\n";
    
    $output .= "\nTERRAIN\n";
    $output .= "-------\n";
    $output .= "Localisation: " . $data['location'] . "\n";
    
    $output .= "\nCOORDONNÉES\n";
    $output .= "----\n";
    $output .= "Nom: " . $data['name'] . "\n";
    if ($data['company']) $output .= "Raison sociale du demandeur: " . $data['company'] . "\n";
    $output .= "Email: " . $data['email'] . "\n";
    $output .= "Téléphone: " . $data['phone'] . "\n";
    $output .= "Adresse de facturation: " . $data['billing_address'] . "\n";
    $output .= "Client à facturer: " . $data['billing_name'] . "\n";
    if ($data['billing_company']) $output .= "Raison sociale du client: " . $data['billing_company'] . "\n";
    
    if ($data['message']) {
        $output .= "\nMESSAGE\n";
        $output .= "-------\n";
        $output .= $data['message'] . "\n";
    }
    
    if (!empty($data['files'])) {
        $output .= "\nFICHIERS JOINTS (" . count($data['files']) . ")\n";
        $output .= "---------------\n";
        foreach ($data['files'] as $file) {
            $output .= "- " . $file['original'] . " (" . formatBytes($file['size']) . ")\n";
            $output .= "  Chemin: " . $file['path'] . "\n";
        }
    }
    
    $output .= "\nMÉTADONNÉES\n";
    $output .= "------\n";
    $output .= "Date: " . $data['submitted_at'] . "\n";
    $output .= "IP: " . $data['ip_address'] . "\n";
    
    return $output;
}

function formatBytes($bytes) {
    $units = ['B', 'KB', 'MB'];
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    $bytes /= (1 << (10 * $pow));
    return round($bytes, 2) . ' ' . $units[$pow];
}

// EMAIL À L'ADMIN (HTML)
function format_email_admin($data) {
    $html = "<!DOCTYPE html><html><head><meta charset='UTF-8'><style>";
    $html .= "body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }";
    $html .= ".container { max-width: 600px; margin: 0 auto; padding: 20px; }";
    $html .= ".header { background: #172d43; color: white; padding: 20px; border-radius: 5px; }";
    $html .= ".section { margin: 20px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #172d43; }";
    $html .= ".section-title { font-weight: bold; color: #172d43; font-size: 1.1em; margin-bottom: 10px; }";
    $html .= ".field { margin: 8px 0; }";
    $html .= ".label { font-weight: bold; color: #172d43; }";
    $html .= ".value { margin-left: 10px; }";
    $html .= ".footer { font-size: 12px; color: #999; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }";
    $html .= ".file-list { margin-left: 10px; }";
    $html .= ".file-item { padding: 5px 0; }";
    $html .= ".success-banner { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; border-radius: 5px; margin-bottom: 20px; }";
    $html .= "</style></head><body>";
    
    $html .= "<div class='container'>";
    $html .= "<div class='header'>";
    $html .= "<h1>✉️ Nouvelle Demande de Contact</h1>";
    $html .= "</div>";
    
    $html .= "<div class='success-banner'>";
    $html .= "<strong>Demande reçue le " . date('d/m/Y à H:i:s') . "</strong>";
    $html .= "</div>";
    
    // Profil et projet
    $html .= "<div class='section'>";
    $html .= "<div class='section-title'>📋 Profil & Projet</div>";
    if (!empty($data['profile'])) {
        $html .= "<div class='field'><span class='label'>Profil:</span><span class='value'>" . htmlspecialchars($data['profile']) . "</span></div>";
        if (!empty($data['profile_other'])) $html .= "<div class='field'><span class='value'>→ " . htmlspecialchars($data['profile_other']) . "</span></div>";
    }
    if (!empty($data['need'])) {
        $html .= "<div class='field'><span class='label'>Besoin:</span><span class='value'>" . htmlspecialchars($data['need']) . "</span></div>";
        if (!empty($data['need_other'])) $html .= "<div class='field'><span class='value'>→ " . htmlspecialchars($data['need_other']) . "</span></div>";
    }
    if (!empty($data['status'])) {
        $html .= "<div class='field'><span class='label'>Avancement:</span><span class='value'>" . htmlspecialchars($data['status']) . "</span></div>";
        if (!empty($data['status_other'])) $html .= "<div class='field'><span class='value'>→ " . htmlspecialchars($data['status_other']) . "</span></div>";
    }
    $html .= "</div>";
    
    // Localisation
    $html .= "<div class='section'>";
    $html .= "<div class='section-title'>📍 Localisation</div>";
    $html .= "<div class='field'><span class='label'>Terrain:</span><span class='value'>" . htmlspecialchars($data['location']) . "</span></div>";
    $html .= "</div>";
    
    // Contact
    $html .= "<div class='section'>";
    $html .= "<div class='section-title'>👤 Coordonnées</div>";
    $html .= "<div class='field'><span class='label'>Nom:</span><span class='value'>" . htmlspecialchars($data['name']) . "</span></div>";
    if (!empty($data['company'])) $html .= "<div class='field'><span class='label'>Raison sociale du demandeur:</span><span class='value'>" . htmlspecialchars($data['company']) . "</span></div>";
    $html .= "<div class='field'><span class='label'>Email:</span><span class='value'><a href='mailto:" . htmlspecialchars($data['email']) . "'>" . htmlspecialchars($data['email']) . "</a></span></div>";
    $html .= "<div class='field'><span class='label'>Téléphone:</span><span class='value'><a href='tel:" . htmlspecialchars($data['phone']) . "'>" . htmlspecialchars($data['phone']) . "</a></span></div>";
    $html .= "</div>";

    $html .= "<div class='section'><div class='section-title'>Facturation</div>";
    $html .= "<div class='field'><span class='label'>Client à facturer:</span><span class='value'>" . htmlspecialchars($data['billing_name']) . "</span></div>";
    if (!empty($data['billing_company'])) $html .= "<div class='field'><span class='label'>Raison sociale:</span><span class='value'>" . htmlspecialchars($data['billing_company']) . "</span></div>";
    $html .= "<div class='field'><span class='label'>Adresse:</span><span class='value'>" . htmlspecialchars($data['billing_address']) . "</span></div>";
    $html .= "<div class='field'><span class='label'>Demande pour:</span><span class='value'>" . ($data['billing_party'] === 'self' ? 'Le demandeur' : 'Un autre client') . "</span></div></div>";
    
    // Message
    if (!empty($data['message'])) {
        $html .= "<div class='section'>";
        $html .= "<div class='section-title'>💬 Message</div>";
        $html .= "<div class='field'>" . nl2br(htmlspecialchars($data['message'])) . "</div>";
        $html .= "</div>";
    }
    
    // Fichiers
    if (!empty($data['files'])) {
        $html .= "<div class='section'>";
        $html .= "<div class='section-title'>📎 Fichiers Joints (" . count($data['files']) . ")</div>";
        $html .= "<div class='file-list'>";
        foreach ($data['files'] as $file) {
            $html .= "<div class='file-item'>📄 " . htmlspecialchars($file['original']) . " (" . formatBytes($file['size']) . ")</div>";
        }
        $html .= "</div>";
        $html .= "</div>";
    } elseif ($data['no_documents']) {
        $html .= "<div class='section'><div class='section-title'>Pièces jointes</div><div>Le demandeur n’a pas de documents à joindre.</div></div>";
    }
    
    // Métadonnées
    $html .= "<div class='footer'>";
    $html .= "<p>IP: " . htmlspecialchars($data['ip_address']) . "<br>";
    $html .= "Date: " . htmlspecialchars($data['submitted_at']) . "<br>";
    $html .= "Formulaire: geoterria.com/#contact</p>";
    $html .= "</div>";
    
    $html .= "</div></body></html>";
    return $html;
}

// EMAIL DE CONFIRMATION CLIENT (HTML)
function format_email_client($data) {
    $html = "<!DOCTYPE html><html><head><meta charset='UTF-8'><style>";
    $html .= "body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }";
    $html .= ".container { max-width: 600px; margin: 0 auto; padding: 20px; }";
    $html .= ".header { background: #172d43; color: white; padding: 20px; border-radius: 5px; text-align: center; }";
    $html .= ".section { margin: 20px 0; padding: 15px; background: #f9f9f9; border-radius: 5px; }";
    $html .= ".section-title { font-weight: bold; color: #172d43; font-size: 1.1em; margin-bottom: 10px; }";
    $html .= ".success-box { background: #d4edda; border: 2px solid #28a745; color: #155724; padding: 15px; border-radius: 5px; margin: 20px 0; text-align: center; font-size: 1.1em; font-weight: bold; }";
    $html .= ".info-box { background: #e7f3ff; border-left: 4px solid #2196F3; padding: 15px; margin: 15px 0; }";
    $html .= ".agencies { margin: 10px 0; }";
    $html .= ".agency { margin: 10px 0; padding: 10px; background: white; border-left: 3px solid #172d43; }";
    $html .= ".footer { font-size: 12px; color: #999; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; }";
    $html .= ".button { background: #172d43; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 15px 0; }";
    $html .= "</style></head><body>";
    
    $html .= "<div class='container'>";
    $html .= "<div class='header'>";
    $html .= "<h1>✅ Demande Reçue</h1>";
    $html .= "<p>Merci de nous avoir contactés !</p>";
    $html .= "</div>";
    
    $html .= "<div class='success-box'>";
    $html .= "Votre demande a été enregistrée avec succès.<br>";
    $html .= "Un géotechnicien vous recontacterai très rapidement.";
    $html .= "</div>";
    
    $html .= "<div class='section'>";
    $html .= "<div class='section-title'>📋 Résumé de Votre Demande</div>";
    $html .= "<p><strong>Nom:</strong> " . htmlspecialchars($data['name']) . "</p>";
    $html .= "<p><strong>Email:</strong> " . htmlspecialchars($data['email']) . "</p>";
    $html .= "<p><strong>Téléphone:</strong> " . htmlspecialchars($data['phone']) . "</p>";
    
    if (!empty($data['location'])) {
        $html .= "<p><strong>Terrain:</strong> " . htmlspecialchars($data['location']) . "</p>";
    }
    
    if (!empty($data['profile']) || !empty($data['need']) || !empty($data['status'])) {
        $html .= "<p><strong>Votre Projet:</strong><br>";
        if (!empty($data['profile'])) $html .= "• Profil: " . htmlspecialchars($data['profile']) . "<br>";
        if (!empty($data['need'])) $html .= "• Besoin: " . htmlspecialchars($data['need']) . "<br>";
        if (!empty($data['status'])) $html .= "• Avancement: " . htmlspecialchars($data['status']) . "<br>";
        $html .= "</p>";
    }
    
    $html .= "</div>";
    
    $html .= "<div class='info-box'>";
    $html .= "<strong>⏱️ Délai de Réponse</strong><br>";
    $html .= "Nous traitons les demandes le plus vite possible.<br>";
    $html .= "Un devis vous sera envoyé sous une semaine.";
    $html .= "</div>";
    
    $html .= "<div class='section'>";
    $html .= "<div class='section-title'>📞 Nos Agences</div>";
    $html .= "<div class='agencies'>";
    
    $html .= "<div class='agency'>";
    $html .= "<strong>🏢 Toulon (Siège)</strong><br>";
    $html .= "42 Av. Irène et Jean Frédéric Joliot Curie<br>";
    $html .= "83130 La Garde<br>";
    $html .= "☎️ <a href='tel:+33494123456'>+33 (0)4 94 12 34 56</a>";
    $html .= "</div>";
    
    $html .= "<div class='agency'>";
    $html .= "<strong>🏢 Aix-en-Provence</strong><br>";
    $html .= "Eguilles, Bouches-du-Rhône<br>";
    $html .= "☎️ <a href='tel:+33494278740'>+33 (0)4 94 27 87 40</a>";
    $html .= "</div>";
    
    $html .= "<div class='agency'>";
    $html .= "<strong>🏢 Toulouse</strong><br>";
    $html .= "Toulouse, Haute-Garonne<br>";
    $html .= "☎️ <a href='tel:+33494278740'>+33 (0)4 94 27 87 40</a>";
    $html .= "</div>";
    
    $html .= "</div>";
    $html .= "</div>";
    
    $html .= "<div class='section'>";
    $html .= "<div class='section-title'>❓ Des Questions ?</div>";
    $html .= "<p>N'hésitez pas à nous contacter directement :</p>";
    $html .= "<p>";
    $html .= "<strong>Email:</strong> <a href='mailto:contact@geoterria.com'>contact@geoterria.com</a><br>";
    $html .= "<strong>Site:</strong> <a href='https://geoterria.com'>geoterria.com</a>";
    $html .= "</p>";
    $html .= "</div>";
    
    $html .= "<div class='footer'>";
    $html .= "<p>© 2026 GéoTerria - Bureau d'Études Géotechniques<br>";
    $html .= "Certifié NF P 94-500<br>";
    $html .= "<a href='https://geoterria.com/confidentialite/'>Politique de Confidentialité</a></p>";
    $html .= "</div>";
    
    $html .= "</div></body></html>";
    return $html;
}
?>





