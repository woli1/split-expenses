package ksourisE.split_expenses.member;


import java.util.UUID;

public interface MemberService {


    public MemberResponseDto createMember(MemberRequestDto memberRequestDto);
    public void deleteLocalProfile();
    public MemberResponseDto geMyProfile();
    public MemberResponseDto updateMyProfile(MemberUpdateRequestDto updateDto);
    public void inviteMember();



    //Admin

    MemberResponseDto getMemberById(UUID id);
    public MemberResponseDto updateMemberById(UUID id, MemberUpdateRequestDto updateDto);
    public void deleteMemberById(UUID id);



}
