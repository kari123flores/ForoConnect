package cl.duoc.foroconnect_publicaciones.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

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

                // CONSULTAS PUBLICAS
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/categorias/**",
                    "/api/publicaciones/**",
                    "/api/comentarios/**"
                ).permitAll()

                // ADMINISTRACION DE CATEGORIAS
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/categorias/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/categorias/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/categorias/**"
                ).hasRole("ADMIN")

                // CREAR PUBLICACIONES Y COMENTARIOS
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/publicaciones/**",
                    "/api/comentarios/**"
                ).hasAnyRole("USUARIO", "ADMIN")

                // MODIFICAR PUBLICACIONES Y COMENTARIOS
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/publicaciones/**",
                    "/api/comentarios/**"
                ).hasRole("ADMIN")

                // ELIMINAR PUBLICACIONES Y COMENTARIOS
                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/publicaciones/**",
                    "/api/comentarios/**"
                ).hasRole("ADMIN")

                .requestMatchers("/error").permitAll()

                .anyRequest().denyAll()
            )

            .httpBasic(basic -> {});

        return http.build();
    }
}