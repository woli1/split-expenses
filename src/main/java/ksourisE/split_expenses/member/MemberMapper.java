package ksourisE.split_expenses.member;


import org.springframework.stereotype.Service;

@Service

public class MemberMapper {

    public Member mapToEntity(MemberRequestDto memberRequestDto){

        return Member.builder()
                .email(memberRequestDto.getEmail())
                .firstName(memberRequestDto.getFirstName())
                .lastName(memberRequestDto.getLastName())
                .build();

    }

    public  MemberResponseDto mapToResponseDto(Member member){

        return MemberResponseDto.builder()
                .id(member.getId())
                .email(member.getEmail())
                .firstName(member.getFirstName())
                .lastName(member.getLastName())
                .build();


    }


}
