#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.foroconnect_moderacion.service;

import ${package}.foroconnect_moderacion.model.Publicacion;
import ${package}.foroconnect_moderacion.model.Comentario;
import ${package}.foroconnect_moderacion.repository.PublicacionRepository;
import ${package}.foroconnect_moderacion.repository.ComentarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModeracionService {

    private final PublicacionRepository publicacionRepository;
    private final ComentarioRepository comentarioRepository;

    public ModeracionService(
            PublicacionRepository publicacionRepository,
            ComentarioRepository comentarioRepository) {

        this.publicacionRepository = publicacionRepository;
        this.comentarioRepository = comentarioRepository;
    }

    // BANEAR O DESBANEAR PUBLICACION
    @Transactional
    public Publicacion cambiarEstadoPublicacion(
            Long id, boolean baneada) {

        Publicacion publicacion = publicacionRepository
                .findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Publicacion no encontrada"
                    )
                );

        publicacion.setBaneada(baneada);

        return publicacionRepository.save(publicacion);
    }

    // BANEAR O DESBANEAR COMENTARIO
    @Transactional
    public Comentario cambiarEstadoComentario(
            Long id, boolean baneado) {

        Comentario comentario = comentarioRepository
                .findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Comentario no encontrado"
                    )
                );

        comentario.setBaneado(baneado);

        return comentarioRepository.save(comentario);
    }
}