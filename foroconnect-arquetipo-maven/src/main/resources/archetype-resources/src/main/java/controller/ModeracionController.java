#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.controller;

import ${package}.model.Publicacion;
import ${package}.model.Comentario;
import ${package}.service.ModeracionService;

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