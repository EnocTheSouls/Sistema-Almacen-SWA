# Multi-stage Dockerfile for .NET 10 Backend
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY ["SistemaAlmacen.Api.csproj", "./"]
RUN dotnet restore "SistemaAlmacen.Api.csproj"

# Copy everything and build
COPY . .
RUN dotnet publish "SistemaAlmacen.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

# Create non-root user
RUN adduser --disabled-password --gecos "" appuser && chown -R appuser /app
USER appuser

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "SistemaAlmacen.Api.dll"]