/**
 * auth.js
 * Handles company name extraction from email and other client-side auth logic
 */

export function extractCompanyName(email) {
    if (!email || !email.includes("@")) return "";
    
    const domain = email.split("@")[1];
    if (!domain) return "";
    
    // Strip TLD and common subdomains
    const parts = domain.split(".");
    const ignore = ["mail", "email", "my", "get", "app", "go", "com", "net", "org", "co"];
    
    const namePart = parts.find(p => p.length > 2 && !ignore.includes(p)) || parts[0];
    if (!namePart) return "";
    
    // Capitalize first letter
    return namePart.charAt(0).toUpperCase() + namePart.slice(1);
}

// Bind to DOM if on signup page
document.addEventListener("DOMContentLoaded", () => {
    const emailInput = document.getElementById("email");
    const companyInput = document.getElementById("company_name");
    
    if (emailInput && companyInput) {
        emailInput.addEventListener("input", (e) => {
            const suggested = extractCompanyName(e.target.value);
            // Only pre-fill if the user hasn't explicitly edited the company field
            if (suggested && !companyInput.dataset.userEdited) {
                companyInput.value = suggested;
            }
        });

        companyInput.addEventListener("input", (e) => {
            // Mark as manually edited so auto-fill stops overwriting
            e.target.dataset.userEdited = "true";
        });
    }
});
