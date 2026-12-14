package cl.duoc.foroconnect_moderacion.repository;

import cl.duoc.foroconnect_moderacion.model.Publicacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PublicacionRepository
        extends JpaRepository<Publicacion, Long> {

}