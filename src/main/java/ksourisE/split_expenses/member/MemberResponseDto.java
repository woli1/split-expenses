package ksourisE.split_expenses.member;

import lombok.Builder;

import java.util.UUID;



@Builder

public class MemberResponseDto {

    private UUID id;
    private String email;
    private String firstName;
    private String lastName;



}
