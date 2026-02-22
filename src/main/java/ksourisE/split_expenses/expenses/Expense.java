package ksourisE.split_expenses.expenses;


import jakarta.persistence.*;
import ksourisE.split_expenses.group.Group;
import ksourisE.split_expenses.member.Member;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class Expense {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID idE;

    private String descritpion;
    @Column(nullable = false)
    private String cetegorie;
    @Column(nullable = false)
    private BigDecimal amount;
    @Column(nullable = false)
    private LocalDate expenseDate;
    @Column(nullable = false)
    private Instant createdAt;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private Group group;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id")
    private Member member;





    @PrePersist
    void prePersist(){
        if(idE==null) idE=UUID.randomUUID();
        if(createdAt==null)createdAt=Instant.now();
    }















}
