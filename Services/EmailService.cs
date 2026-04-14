using MailKit.Net.Smtp;
using MimeKit;
using Thuisbatterij.Models;

namespace Thuisbatterij.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration config, ILogger<EmailService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task<bool> SendOfferteRequestAsync(OfferteRequest request)
    {
        try
        {
            var smtpHost = _config["Email:SmtpHost"] ?? "smtp.gmail.com";
            var smtpPort = int.Parse(_config["Email:SmtpPort"] ?? "587");
            var smtpUser = _config["Email:SmtpUser"] ?? "";
            var smtpPass = _config["Email:SmtpPass"] ?? "";
            var toEmail = _config["Email:ToEmail"] ?? "info@thuisbatterij.nl";
            var fromEmail = _config["Email:FromEmail"] ?? "noreply@thuisbatterij.nl";

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("Thuisbatterij Website", fromEmail));
            message.To.Add(new MailboxAddress("Thuisbatterij", toEmail));
            message.Subject = $"Nieuwe offerte aanvraag van {request.Naam}";

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = $@"
                <html>
                <body style='font-family: Arial, sans-serif; color: #333;'>
                    <h2 style='color: #10B981;'>Nieuwe Offerte Aanvraag</h2>
                    <table style='border-collapse: collapse; width: 100%; max-width: 600px;'>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>Naam:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.Naam)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>E-mail:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.Email)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>Telefoon:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.Telefoon)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>Postcode:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.Postcode)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>Gebruik:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.GebruikType)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>Zonnepanelen:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.HeeftZonnepanelen)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold; border-bottom: 1px solid #eee;'>Capaciteit:</td><td style='padding: 8px; border-bottom: 1px solid #eee;'>{System.Net.WebUtility.HtmlEncode(request.GewensteCapaciteit)}</td></tr>
                        <tr><td style='padding: 8px; font-weight: bold;'>Bericht:</td><td style='padding: 8px;'>{System.Net.WebUtility.HtmlEncode(request.Bericht ?? "Geen bericht")}</td></tr>
                    </table>
                </body>
                </html>"
            };

            message.Body = bodyBuilder.ToMessageBody();

            if (string.IsNullOrEmpty(smtpUser))
            {
                _logger.LogWarning("SMTP not configured. Offerte from {Name} ({Email}) logged instead of sent.", request.Naam, request.Email);
                _logger.LogInformation("Offerte details: {Type}, Zonnepanelen: {Solar}, Capaciteit: {Cap}, Postcode: {Pc}",
                    request.GebruikType, request.HeeftZonnepanelen, request.GewensteCapaciteit, request.Postcode);
                return true;
            }

            using var client = new SmtpClient();
            await client.ConnectAsync(smtpHost, smtpPort, MailKit.Security.SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(smtpUser, smtpPass);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Offerte email sent for {Name}", request.Naam);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send offerte email for {Name}", request.Naam);
            return false;
        }
    }
}
