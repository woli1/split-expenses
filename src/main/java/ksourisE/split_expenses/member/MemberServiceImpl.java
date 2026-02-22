package ksourisE.split_expenses.member;

import ksourisE.split_expenses.keycloak.ClientAdminService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;


@Service
@RequiredArgsConstructor
@Slf4j
public class MemberServiceImpl implements MemberService{

    private final MemberRepository memberRepository;
    private final CurrentUserService currentUserService;
    private final ClientAdminService clientAdminService;
    private final MemberMapper memberMapper;


    @Transactional
    @Override
    public MemberResponseDto createMember(MemberRequestDto memberRequestDto) {
        /*String keycloakId=currentUserService.getCurrentMember().getKeycloakId();
        if(memberRepository.findByKeycloakId(keycloakId).isPresent()){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Member already exists");
        }*/

        String keycloakId=null;

        try{
            keycloakId=clientAdminService.createUser(memberRequestDto.getFirstName(),memberRequestDto.getLastName(),memberRequestDto.getEmail(),memberRequestDto.getEmail(),memberRequestDto.getPassword(),"Member");

            Member member=memberMapper.mapToEntity(memberRequestDto);
            member.setKeycloakId(keycloakId);

            return memberMapper.mapToResponseDto(memberRepository.save(member));


        }
        catch(DataIntegrityViolationException e){
            safeDeleteKeycloakUser(keycloakId, "createMember DB constaint");
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Member already exists",e);
        }
        catch(Exception e){
            safeDeleteKeycloakUser(keycloakId,"failed to create member");
            throw e;
        }



    }
    public void inviteMember(){

    }
    @Transactional
    @Override
    public void deleteLocalProfile() {
        Member member=currentUserService.getCurrentMember();
        memberRepository.delete(member);
        clientAdminService.deleteUserById(member.getKeycloakId());
        log.info("delete user");

    }
    @Transactional(readOnly = true)
    @Override
    public MemberResponseDto geMyProfile() {
        return memberMapper.mapToResponseDto(currentUserService.getCurrentMember());

    }
    @Transactional
    @Override
    public MemberResponseDto updateMyProfile(MemberUpdateRequestDto updateDto) {
        Member member =update(currentUserService.getCurrentMember(),updateDto);
        return memberMapper.mapToResponseDto(member);
    }

    @Transactional(readOnly = true)
    @Override
    public MemberResponseDto getMemberById(UUID id) {
        return memberMapper.mapToResponseDto(memberRepository.findMemberById(id));
    }
    @Transactional
    @Override
    public MemberResponseDto updateMemberById(UUID id, MemberUpdateRequestDto updateDto) {
        Member member=memberRepository.findMemberById(id);
        Member updatedMember=update(member,updateDto);

        return  memberMapper.mapToResponseDto(updatedMember);
    }
    @Transactional
    @Override
    public void deleteMemberById(UUID id) {
        Member member=memberRepository.findMemberById(id);
        clientAdminService.deleteUserById(member.getKeycloakId());
        memberRepository.delete(member);

    }
    private void safeDeleteKeycloakUser(String keycloakId,String reason){
        if(keycloakId == null || keycloakId.isBlank()){
            return ;
        }
        try{
            clientAdminService.deleteUserById(keycloakId);
            log.warn("compensaton: deletedd Keycloak user after failure. reason:{}",reason);
        }
        catch(RuntimeException e){
            log.error("Compensation failed: could not delete Keycloak user. ");
        }
    }
    private Member update(Member existingMember,MemberUpdateRequestDto memberUpdateRequestDto){

        if(memberUpdateRequestDto.getFirstName()!=null && !memberUpdateRequestDto.getFirstName().isBlank()){
            existingMember.setFirstName(memberUpdateRequestDto.getFirstName());
        }

        if(memberUpdateRequestDto.getLastName()!=null && !memberUpdateRequestDto.getLastName().isBlank()){
            existingMember.setLastName(memberUpdateRequestDto.getLastName());
        }

        if(memberUpdateRequestDto.getEmail()!=null && !memberUpdateRequestDto.getEmail().isBlank()){
            existingMember.setEmail(memberUpdateRequestDto.getEmail());
        }

        return existingMember;
    }
}
