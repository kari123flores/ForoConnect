#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.foroconnect_moderacion.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.dao.EmptyResultDataAccessException;

@Service
public class UsuarioDetailsService implements UserDetailsService {

    private final JdbcTemplate jdbcTemplate;

    public UsuarioDetailsService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public UserDetails loadUserByUsername(String correo)
            throws UsernameNotFoundException {

        String sql = """
            SELECT CORREO, CONTRASENA, ROL
            FROM USUARIOS
            WHERE CORREO = ?
            """;

        try {
            return jdbcTemplate.queryForObject(
                sql,
                (rs, rowNum) -> User.builder()
                    .username(rs.getString("CORREO"))
                    .password(rs.getString("CONTRASENA"))
                    .roles(rs.getString("ROL"))
                    .build(),
                correo
            );

        } catch (EmptyResultDataAccessException e) {
            throw new UsernameNotFoundException(
                "Usuario no encontrado"
            );
        }
    }
}