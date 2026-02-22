package ksourisE.split_expenses.member;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import ksourisE.split_expenses.expenses.Expense;
import ksourisE.split_expenses.groupmember.Groupmember;
import lombok.*;
import org.hibernate.annotations.Fetch;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "membersX")
@Builder
public class Member {

    @Id
    @Column(nullable = false,updatable = false)
    @GeneratedValue(strategy=GenerationType.AUTO)
    private UUID id;
    @Column(nullable = true,unique = true)
    private String keycloakId;
    @Column(unique =true)
    @Email
    private String email;
    @Column(nullable = false)
    private String firstName;
    @Column(nullable = false)
    private String lastName;
    @Column(nullable = false,updatable = false)
    private Instant createdAt;


    @OneToMany(mappedBy = "member",fetch = FetchType.LAZY)
    private List<Groupmember> groupMemberList;


    @OneToMany(mappedBy = "member",fetch = FetchType.LAZY)
    private List<Expense> expenseList;









    @PrePersist
    void prePersist(){
        if(id==null) id =UUID.randomUUID();
        if(createdAt==null) createdAt=Instant.now();
    }







}
