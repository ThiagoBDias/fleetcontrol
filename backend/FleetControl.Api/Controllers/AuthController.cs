
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.IdentityModel.Tokens;

namespace FleetControl.Api.Controllers;

public record LoginRequest(string Username, string Password);

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _config;

    public AuthController(IConfiguration config)
    {
        _config = config;
    }

    [AllowAnonymous]
    [HttpGet("status")]
    public IActionResult Status()
    {
        return Ok(new { mensagem = "Autenticação disponível" });
    }

    [AllowAnonymous]
    [EnableRateLimiting("login")]
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        if (request is null ||
            string.IsNullOrWhiteSpace(request.Username) ||
            string.IsNullOrEmpty(request.Password))
        {
            return Unauthorized(new { mensagem = "Credenciais inválidas" });
        }

        var username = _config["Auth:Username"]
            ?? throw new InvalidOperationException("Usuário não configurado");

        var salt = Convert.FromBase64String(
            _config["Auth:PasswordSalt"]
            ?? throw new InvalidOperationException("Salt não configurado")
        );

        var hashSalvo = Convert.FromBase64String(
            _config["Auth:PasswordHash"]
            ?? throw new InvalidOperationException("Hash não configurado")
        );

        var iteracoes = int.Parse(
            _config["Auth:PasswordIterations"]
            ?? throw new InvalidOperationException("Iterações não configuradas")
        );

        var hashInformado = Rfc2898DeriveBytes.Pbkdf2(
            request.Password,
            salt,
            iteracoes,
            HashAlgorithmName.SHA256,
            hashSalvo.Length
        );

        var senhaValida = CryptographicOperations.FixedTimeEquals(
            hashInformado,
            hashSalvo
        );

        if (!senhaValida || request.Username != username)
        {
            return Unauthorized(new { mensagem = "Credenciais inválidas" });
        }

        var chave = Convert.FromBase64String(
            _config["Jwt:Key"]
            ?? throw new InvalidOperationException("JWT não configurado")
        );

        var agora = DateTime.UtcNow;
        var expiracao = agora.AddMinutes(30);

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: new[]
            {
                new Claim(ClaimTypes.NameIdentifier, username),
                new Claim(ClaimTypes.Name, username),
                new Claim(ClaimTypes.Role, "Admin")
            },
            notBefore: agora,
            expires: expiracao,
            signingCredentials: new SigningCredentials(
                new SymmetricSecurityKey(chave),
                SecurityAlgorithms.HmacSha256
            )
        );

        return Ok(new
        {
            accessToken = new JwtSecurityTokenHandler().WriteToken(token),
            tokenType = "Bearer",
            expiresAt = expiracao
        });
    }
}
