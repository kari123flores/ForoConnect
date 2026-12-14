#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.foroconnect_moderacion.config;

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

            .cors(cors -> cors.configurationSource(request -> {
                CorsConfiguration config = new CorsConfiguration();

                config.setAllowedOrigins(
                    List.of("http://localhost:4200")
                );

                config.setAllowedMethods(
                    List.of("PUT", "OPTIONS")
                );

                config.setAllowedHeaders(
                    List.of("Authorization", "Content-Type")
                );

                return config;
            }))

            .authorizeHttpRequests(auth -> auth

                // SOLO ADMIN PUEDE MODERAR
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/moderacion/**"
                ).hasRole("ADMIN")

                .requestMatchers("/error").permitAll()

                .anyRequest().denyAll()
            )

            .httpBasic(basic -> {});

        return http.build();
    }
}