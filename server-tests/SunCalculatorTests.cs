using SunMoon.Api.Services;
using Xunit;

namespace SunMoon.Tests
{
    public class SunCalculatorTests
    {
        private readonly SunCalculator _sun = new();

        // expected times are from the PyEphem astronomy library
        [Theory]
        [InlineData("2026-06-21", 42.98, -81.23, "America/Toronto", "2026-06-21T09:45:58Z", "2026-06-22T01:07:36Z")]
        [InlineData("2026-03-20", 42.87, 74.59, "Asia/Bishkek", "2026-03-20T01:05:31Z", "2026-03-20T13:13:30Z")]
        public void FindsSunriseAndSunset(string date, double latitude, double longitude, string zone, string sunrise, string sunset)
        {
            var info = _sun.GetSunInfo(DateOnly.Parse(date), latitude, longitude, TimeZoneInfo.FindSystemTimeZoneById(zone));

            Assert.True(MinutesApart(info.Sunrise!.Value, sunrise) < 1);
            Assert.True(MinutesApart(info.Sunset!.Value, sunset) < 1);
        }

        [Theory]
        [InlineData("2026-06-21", "polar day", 1440)]
        [InlineData("2026-12-21", "polar night", 0)]
        public void WorksInTheFarNorth(string date, string status, int minutes)
        {
            var info = _sun.GetSunInfo(DateOnly.Parse(date), 69.65, 18.96, TimeZoneInfo.FindSystemTimeZoneById("Europe/Oslo"));

            Assert.Equal(status, info.Status);
            Assert.Equal(minutes, info.DayLengthMinutes);
            Assert.Null(info.Sunrise);
        }

        [Fact]
        public void KeepsTheDateOfTheCity()
        {
            var date = new DateOnly(2026, 1, 15);
            var info = _sun.GetSunInfo(date, 1.87, -157.4, TimeZoneInfo.FindSystemTimeZoneById("Pacific/Kiritimati"));

            Assert.Equal(date, DateOnly.FromDateTime(info.SolarNoon.DateTime));
        }

        // private helper
        private static double MinutesApart(DateTimeOffset time, string expected)
        {
            return Math.Abs((time - DateTimeOffset.Parse(expected)).TotalMinutes);
        }
    }
}
