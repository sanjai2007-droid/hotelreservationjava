$mavenDir = ".\apache-maven-3.9.6"
if (-not (Test-Path $mavenDir)) {
    Write-Host "Maven not found. Downloading Apache Maven..."
    Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip" -OutFile "maven.zip"
    Write-Host "Extracting Maven..."
    Expand-Archive -Path "maven.zip" -DestinationPath "." -Force
    Remove-Item "maven.zip"
}

Write-Host "Starting Java Spring Boot application..."
.\apache-maven-3.9.6\bin\mvn.cmd clean spring-boot:run
