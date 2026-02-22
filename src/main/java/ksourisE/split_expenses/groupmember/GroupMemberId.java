package ksourisE.split_expenses.groupmember;


import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.util.UUID;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GroupMemberId implements Serializable {

    @Column(name  ="group_id",nullable=false)
    private UUID groupId;

    @Column(name="member_id",nullable=false)
    private UUID memberId;

}
