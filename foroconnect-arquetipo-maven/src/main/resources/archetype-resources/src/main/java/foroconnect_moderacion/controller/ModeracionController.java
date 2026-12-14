#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.foroconnect_moderacion.controller;

import ${package}.foroconnect_moderacion.model.Publicacion;
import ${package}.foroconnect_moderacion.model.Comentario;
import ${package}.foroconnect_moderacion.service.ModeracionService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/moderacion")
public class ModeracionController {

    private final ModeracionService service;

    public ModeracionController(ModeracionService service) {
        this.service = service;
    }

    // BANEAR O DESBANEAR PUBLICACION
    @PutMapping("/publicaciones/{id}")
    public Publicacion cambiarEstadoPublicacion(
            @PathVariable Long id,
            @RequestParam boolean baneada) {

        return service.cambiarEstadoPublicacion(id, baneada);
    }

    // BANEAR O DESBANEAR COMENTARIO
    @PutMapping("/comentarios/{id}")
    public Comentario cambiarEstadoComentario(
            @PathVariable Long id,
            @RequestParam boolean baneado) {

        return service.cambiarEstadoComentario(id, baneado);
    }
}