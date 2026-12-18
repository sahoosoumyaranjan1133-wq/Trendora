# Build stage
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn -B -DskipTests package

# Runtime stage
FROM eclipse-temurin:21-jre

WORKDIR /app

# Install TiDB Cloud CA certificate
COPY certs/isrgrootx1.pem /tmp/isrgrootx1.pem

RUN keytool -importcert -noprompt \
    -alias isrg-root-x1 \
    -file /tmp/isrgrootx1.pem \
    -cacerts \
    -storepass changeit

RUN rm /tmp/isrgrootx1.pem

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
