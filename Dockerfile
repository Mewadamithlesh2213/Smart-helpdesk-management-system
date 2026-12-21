
# Stage 1: Build and publish
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

# Copy project files
COPY ["Helpdesk.API/Helpdesk.API.csproj", "Helpdesk.API/"]
COPY ["Helpdesk.BLL/Helpdesk.BLL.csproj", "Helpdesk.BLL/"]
COPY ["Helpdesk.DAL/Helpdesk.DAL.csproj", "Helpdesk.DAL/"]

# Restore NuGet packages
RUN dotnet restore "Helpdesk.API/Helpdesk.API.csproj"

# Copy remaining source code
COPY . .

# Publish application
WORKDIR /src/Helpdesk.API

RUN dotnet publish "Helpdesk.API.csproj" -c Release -o /app/publish --no-restore /p:UseAppHost=false

# Stage 2: Production runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

# Configure application port
ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

# Copy published application
COPY --from=build /app/publish .

# Run as non-root user
USER app

# Start application
ENTRYPOINT ["dotnet", "Helpdesk.API.dll"]
