using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _configuration;

    // Usuarios simulados en memoria (en producción usar base de datos)
    private static readonly Dictionary<string, string> _users = new()
    {
        { "admin", "admin123" },
        { "usuario", "pass123" },
        { "demo", "demo" }
    };

    public AuthController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    /// <summary>
    /// Autentica al usuario y devuelve un JWT.
    /// </summary>
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { message = "Usuario y contraseña son requeridos." });

        if (!_users.TryGetValue(request.Username.ToLower(), out var storedPassword) ||
            storedPassword != request.Password)
        {
            return Unauthorized(new { message = "Credenciales inválidas." });
        }

        var token = GenerateJwtToken(request.Username);
        return Ok(token);
    }

    /// <summary>
    /// Valida el token JWT del usuario autenticado y devuelve su información.
    /// Requiere el header: Authorization: Bearer {token}
    /// </summary>
    [Authorize]
    [HttpGet("validate")]
    public IActionResult Validate()
    {
        var username = User.FindFirst(ClaimTypes.Name)?.Value
                    ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

        return Ok(new
        {
            username,
            message = "Sesión válida.",
            validatedAt = DateTime.UtcNow
        });
    }

    // ---------------------------------------------------------------
    private LoginResponse GenerateJwtToken(string username)
    {
        var jwtSettings = _configuration.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiration = DateTime.UtcNow.AddMinutes(double.Parse(jwtSettings["ExpiresInMinutes"]!));

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, username),
            new Claim(JwtRegisteredClaimNames.Sub, username),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: expiration,
            signingCredentials: credentials
        );

        return new LoginResponse
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            Username = username,
            Expiration = expiration
        };
    }
}
