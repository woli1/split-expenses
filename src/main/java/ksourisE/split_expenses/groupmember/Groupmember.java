package ksourisE.split_expenses.groupmember;


import jakarta.persistence.*;
import ksourisE.split_expenses.group.Group;
import ksourisE.split_expenses.member.Member;
import lombok.*;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@Builder

public class Groupmember {

    @EmbeddedId
    private GroupMemberId id;

    @ManyToOne(fetch= FetchType.LAZY,optional = false)
    @MapsId("groupId")
    @JoinColumn(name="group_id",nullable = false)
    private Group group;


    @ManyToOne(fetch = FetchType.LAZY,optional = false)
    @MapsId("memberId")
    @JoinColumn(name = "member_id",nullable = false)
    private Member member;
}
