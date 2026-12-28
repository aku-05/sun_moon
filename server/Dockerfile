# Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app

COPY ["SunMoon.Api.csproj", "./"]
RUN dotnet restore "SunMoon.Api.csproj"

COPY . .
RUN dotnet publish "SunMoon.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

USER $APP_UID
EXPOSE 8080

ENTRYPOINT ["dotnet", "SunMoon.Api.dll"]
