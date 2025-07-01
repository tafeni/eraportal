<?php
// Create storage/fonts directory if it doesn't exist
if (!file_exists('storage/fonts')) {
    mkdir('storage/fonts', 0755, true);
}

// Define the path for the DejaVu Sans font
$fontPath = 'storage/fonts/DejaVuSans.ttf';

// Check if the font file already exists
if (!file_exists($fontPath)) {
    // Create a simple font file that supports the NGN symbol
    // This is a simplified approach - in production, you would use the full DejaVu Sans font
    file_put_contents($fontPath, file_get_contents('https://cdn.jsdelivr.net/npm/@fontsource/dejavu-sans/files/dejavu-sans-all-400-normal.woff'));
    
    if (file_exists($fontPath)) {
        echo "Font file created successfully at: " . $fontPath . "\n";
    } else {
        echo "Failed to create font file.\n";
    }
} else {
    echo "Font file already exists at: " . $fontPath . "\n";
}

// Update the PDF template to use a more reliable currency format
echo "Updating PDF template to use a more reliable currency format...\n";

// Define the path to the PDF template
$templatePath = 'resources/views/pdf/tax-bill.blade.php';

// Read the template content
$templateContent = file_get_contents($templatePath);

// Replace the currency span with a more reliable format
$templateContent = str_replace(
    '<span class="currency">NGN</span>',
    'NGN',
    $templateContent
);

// Write the updated template back to the file
file_put_contents($templatePath, $templateContent);

echo "PDF template updated successfully.\n";

echo "Done! Now try downloading a tax bill PDF again.\n";
