using System.ComponentModel.DataAnnotations;

namespace Thuisbatterij.Models;

public class OfferteRequest
{
    [Required(ErrorMessage = "Selecteer waar u de thuisbatterij wilt gebruiken.")]
    public string GebruikType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Geef aan of u al zonnepanelen heeft.")]
    public string HeeftZonnepanelen { get; set; } = string.Empty;

    public string GewensteCapaciteit { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vul uw naam in.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Naam moet tussen 2 en 100 tekens zijn.")]
    public string Naam { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vul uw e-mailadres in.")]
    [EmailAddress(ErrorMessage = "Ongeldig e-mailadres.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vul uw telefoonnummer in.")]
    [Phone(ErrorMessage = "Ongeldig telefoonnummer.")]
    public string Telefoon { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vul uw postcode in.")]
    [RegularExpression(@"^\d{4}\s?[A-Za-z]{2}$", ErrorMessage = "Ongeldige postcode (bijv. 1234 AB).")]
    public string Postcode { get; set; } = string.Empty;

    public string? Bericht { get; set; }

    // Honeypot field for anti-spam
    public string? Website { get; set; }
}
