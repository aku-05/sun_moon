using Microsoft.AspNetCore.Mvc;
using SunMoon.Api.Models;
using SunMoon.Api.Services;

namespace SunMoon.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SkyController : ControllerBase
    {
        private readonly SunCalculator _sun;
        private readonly MoonCalculator _moon;

        public SkyController(SunCalculator sun, MoonCalculator moon)
        {
            _sun = sun;
            _moon = moon;
        }

        [HttpGet]
        public IActionResult GetSky(double latitude, double longitude, string timeZone, DateOnly? date)
        {
            if (!(latitude >= -90 && latitude <= 90) || !(longitude >= -180 && longitude <= 180))
            {
                return BadRequest("Latitude or longitude is not valid.");
            }

            if (!TimeZoneInfo.TryFindSystemTimeZoneById(timeZone, out var zone))
            {
                return BadRequest("Time zone was not found.");
            }

            // use today in the selected city if there is no date
            var day = date ?? DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, zone).DateTime);

            if (!IsValidYear(day.Year))
            {
                return BadRequest("Year must be between 1900 and 2100.");
            }

            return Ok(new SkyInfo
            {
                Date = day,
                TimeZone = timeZone,
                Sun = _sun.GetSunInfo(day, latitude, longitude, zone),
                Moon = _moon.GetMoonInfo(day, zone)
            });
        }

        [HttpGet("calendar")]
        public IActionResult GetCalendar(int year, int month, string timeZone)
        {
            if (!IsValidYear(year) || month < 1 || month > 12)
            {
                return BadRequest("Year or month is not valid.");
            }

            if (!TimeZoneInfo.TryFindSystemTimeZoneById(timeZone, out var zone))
            {
                return BadRequest("Time zone was not found.");
            }

            return Ok(_moon.GetMonth(year, month, zone));
        }

        // private helper
        private static bool IsValidYear(int year)
        {
            return year >= 1900 && year <= 2100;
        }
    }
}
