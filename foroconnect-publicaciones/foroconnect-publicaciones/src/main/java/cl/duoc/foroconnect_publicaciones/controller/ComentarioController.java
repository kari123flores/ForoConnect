package cl.duoc.foroconnect_publicaciones.controller;

import cl.duoc.foroconnect_publicaciones.model.Comentario;
import cl.duoc.foroconnect_publicaciones.service.ComentarioService;
import cl.duoc.foroconnect_publicaciones.service.PublicacionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/comentarios")
public class ComentarioController {

    private final ComentarioService service;
    private final PublicacionService publicacionService;

    public ComentarioController(
            ComentarioService service,
            PublicacionService publicacionService) {

        this.service = service;
        this.publicacionService = publicacionService;
    }

    // VERIFICAR ROL ADMIN
    private boolean esAdmin(Authentication authentication) {
        return authentication != null &&
                authentication.getAuthorities().stream()
                    .anyMatch(rol ->
                        rol.getAuthority().equals("ROLE_ADMIN")
                    );
    }

    // VERIFICAR VISIBILIDAD
    private boolean esVisible(Comentario comentario) {
        return !comentario.isBaneado()
                && comentario.getPublicacion() != null
                && !comentario.getPublicacion().isBaneada();
    }

    // FILTRAR COMENTARIOS BANEADOS
    private List<Comentario> filtrarVisibles(
            List<Comentario> comentarios,
            Authentication authentication) {

        if (esAdmin(authentication)) {
            return comentarios;
        }

        return comentarios.stream()
                .filter(this::esVisible)
                .toList();
    }

    // LISTAR COMENTARIOS
    @GetMapping
    public List<Comentario> listar(
            Authentication authentication) {

        return filtrarVisibles(
                service.listar(),
                authentication
        );
    }

    // BUSCAR COMENTARIO POR ID
    @GetMapping("/{id}")
    public Comentario buscarPorId(
            @PathVariable Long id,
            Authentication authentication) {

        Comentario comentario = service.buscarPorId(id);

        if (!esVisible(comentario) && !esAdmin(authentication)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Comentario no encontrado"
            );
        }

        return comentario;
    }

    // CREAR COMENTARIO
    @PostMapping
    public ResponseEntity<Comentario> guardar(
            @Valid @RequestBody Comentario comentario) {

        if (comentario.getPublicacion() == null ||
                comentario.getPublicacion().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La publicacion es obligatoria"
            );
        }

        var publicacion = publicacionService.buscarPorId(
                comentario.getPublicacion().getId()
        );

        if (publicacion.isBaneada()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No se puede comentar una publicacion baneada"
            );
        }

        comentario.setBaneado(false);

        Comentario nuevo = service.guardar(comentario);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(nuevo);
    }

    // ACTUALIZAR COMENTARIO
    @PutMapping("/{id}")
    public Comentario actualizar(
            @PathVariable Long id,
            @RequestBody Comentario datos) {

        return service.actualizar(id, datos);
    }

    // ELIMINAR COMENTARIO
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id) {

        service.eliminar(id);

        return ResponseEntity.noContent().build();
    }

    // BUSCAR COMENTARIOS POR PUBLICACION
    @GetMapping("/publicacion/{publicacionId}")
    public List<Comentario> buscarPorPublicacion(
            @PathVariable Long publicacionId,
            Authentication authentication) {

        return filtrarVisibles(
                service.buscarPorPublicacion(publicacionId),
                authentication
        );
    }

    // BUSCAR COMENTARIOS POR USUARIO
    @GetMapping("/usuario/{usuarioId}")
    public List<Comentario> buscarPorUsuario(
            @PathVariable Long usuarioId,
            Authentication authentication) {

        return filtrarVisibles(
                service.buscarPorUsuario(usuarioId),
                authentication
        );
    }
}