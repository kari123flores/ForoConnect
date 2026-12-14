#set( $symbol_pound = '#' )
#set( $symbol_dollar = '$' )
#set( $symbol_escape = '\' )
package ${package}.foroconnect_moderacion.model;

import jakarta.persistence.*;
import org.hibernate.type.NumericBooleanConverter;

@Entity
@Table(name = "COMENTARIOS")
public class Comentario {

    @Id
    private Long id;

    @Convert(converter = NumericBooleanConverter.class)
    @Column(name = "BANEADO", nullable = false)
    private boolean baneado;

    public Comentario() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public boolean isBaneado() {
        return baneado;
    }

    public void setBaneado(boolean baneado) {
        this.baneado = baneado;
    }
}