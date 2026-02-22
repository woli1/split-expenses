package ksourisE.split_expenses.group;


import jakarta.persistence.*;
import ksourisE.split_expenses.expenses.Expense;
import ksourisE.split_expenses.groupmember.Groupmember;
import lombok.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;


@Entity
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
@Table(name = "groups")
public class Group {
    @Id
    @Column(nullable = false,unique = true)
    @GeneratedValue
    private UUID id;
    @Column(unique = true)
    private String name;
    @Column(nullable = false)
    private Instant createdAt;



    @OneToMany(mappedBy = "group",fetch = FetchType.LAZY)
    private List<Groupmember> members;


    @OneToMany(mappedBy = "group",fetch = FetchType.LAZY)
    private List<Expense> expenseList;








    @PrePersist
    void prePersit(){
        if(id==null) id=UUID.randomUUID();
        if(createdAt==null) createdAt=Instant.now();
    }





}
