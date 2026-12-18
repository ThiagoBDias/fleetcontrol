
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/FleetControl.Api/FleetControl.Api.csproj backend/FleetControl.Api/
RUN dotnet restore backend/FleetControl.Api/FleetControl.Api.csproj

COPY backend/FleetControl.Api/ backend/FleetControl.Api/
RUN dotnet publish backend/FleetControl.Api/FleetControl.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://0.0.0.0:10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "FleetControl.Api.dll"]
