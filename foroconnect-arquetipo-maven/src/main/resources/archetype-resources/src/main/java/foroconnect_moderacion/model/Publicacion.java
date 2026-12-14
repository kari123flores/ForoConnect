#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.foroconnect_moderacion.model;

import jakarta.persistence.*;
import org.hibernate.type.NumericBooleanConverter;

@Entity
@Table(name = "PUBLICACIONES")
public class Publicacion {

    @Id
    private Long id;

    @Convert(converter = NumericBooleanConverter.class)
    @Column(name = "BANEADA", nullable = false)
    private boolean baneada;

    public Publicacion() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public boolean isBaneada() {
        return baneada;
    }

    public void setBaneada(boolean baneada) {
        this.baneada = baneada;
    }
}