using SunMoon.Api.Services;
using Xunit;

namespace SunMoon.Tests
{
    public class MoonCalculatorTests
    {
        private readonly MoonCalculator _moon = new();

        // expected times are from the PyEphem astronomy library
        [Theory]
        [InlineData("2027-01-01T00:00:00Z", 180, "2027-01-22T12:17:18Z")]
        [InlineData("2027-01-01T00:00:00Z", 0, "2027-01-07T20:24:19Z")]
        [InlineData("2026-06-01T00:00:00Z", 180, "2026-06-29T23:56:36Z")]
        public void FindsNextPhase(string from, double target, string expected)
        {
            var time = _moon.FindNext(DateTimeOffset.Parse(from), target);

            Assert.True(Math.Abs((time - DateTimeOffset.Parse(expected)).TotalMinutes) < 10);
        }

        [Theory]
        [InlineData(0, "New Moon", 0)]
        [InlineData(45, "Waxing Crescent", 15)]
        [InlineData(90, "First Quarter", 50)]
        [InlineData(180, "Full Moon", 100)]
        [InlineData(270, "Last Quarter", 50)]
        [InlineData(359, "New Moon", 0)]
        public void NamesThePhase(double angle, string phase, int illumination)
        {
            Assert.Equal(phase, _moon.GetPhaseName(angle));
            Assert.Equal(illumination, _moon.GetIllumination(angle));
        }

        [Fact]
        public void ReturnsEveryDayOfTheMonth()
        {
            var days = _moon.GetMonth(2028, 2, TimeZoneInfo.Utc);

            Assert.Equal(29, days.Count);
        }
    }
}
