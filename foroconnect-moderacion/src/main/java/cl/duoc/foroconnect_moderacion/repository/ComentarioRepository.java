package cl.duoc.foroconnect_moderacion.repository;

import cl.duoc.foroconnect_moderacion.model.Comentario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ComentarioRepository
        extends JpaRepository<Comentario, Long> {

}