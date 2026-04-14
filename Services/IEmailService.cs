using Thuisbatterij.Models;

namespace Thuisbatterij.Services;

public interface IEmailService
{
    Task<bool> SendOfferteRequestAsync(OfferteRequest request);
}
