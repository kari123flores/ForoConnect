package cl.duoc.foroconnect_usuarios.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {

        http
            .csrf(AbstractHttpConfigurer::disable)

            // CONEXION CON ANGULAR
            .cors(cors -> cors.configurationSource(request -> {
                CorsConfiguration config = new CorsConfiguration();

                config.setAllowedOrigins(
                    List.of("http://localhost:4200")
                );

                config.setAllowedMethods(
                    List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
                );

                config.setAllowedHeaders(
                    List.of("Authorization", "Content-Type")
                );

                return config;
            }))

            .authorizeHttpRequests(auth -> auth

                // REGISTRO PUBLICO
                .requestMatchers(
                    HttpMethod.POST, "/api/usuarios"
                ).permitAll()

                // LOGIN PUBLICO
                .requestMatchers(
                    HttpMethod.POST, "/api/usuarios/login"
                ).permitAll()

                // MODIFICACION DEL PERFIL PROPIO
                .requestMatchers(
                    HttpMethod.PUT, "/api/usuarios/perfil"
                ).hasAnyRole("USUARIO", "ADMIN")

                // SOLO ADMIN PUEDE ELIMINAR USUARIOS
                .requestMatchers(
                    HttpMethod.DELETE, "/api/usuarios/**"
                ).hasRole("ADMIN")

                // ADMIN PUEDE MODIFICAR OTROS USUARIOS
                .requestMatchers(
                    HttpMethod.PUT, "/api/usuarios/**"
                ).hasRole("ADMIN")

                // USUARIOS AUTENTICADOS PUEDEN CONSULTAR
                .requestMatchers(
                    HttpMethod.GET, "/api/usuarios/**"
                ).hasAnyRole("USUARIO", "ADMIN")

                // PERMITIR MOSTRAR ERRORES
                .requestMatchers("/error").permitAll()

                // BLOQUEAR OTRAS SOLICITUDES
                .anyRequest().denyAll()
            )

            .httpBasic(basic -> {});

        return http.build();
    }
}