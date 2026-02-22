package ksourisE.split_expenses.member;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Small helper used in services to access the currently authenticated user.
 *
 * Company-style: controllers stay thin and the service layer resolves the current user from the JWT.
 */
@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final MemberRepository memberRepository;

    public Member getCurrentMember(){
        String keycloakId=getCurrentKeycloakId();
        return memberRepository.findByKeycloakId(keycloakId).orElseThrow(()-> new RuntimeException("user with not found"));
    }

    private String getCurrentKeycloakId() {
        Authentication authentication=SecurityContextHolder.getContext().getAuthentication();

        if(authentication==null || !authentication.isAuthenticated()){
            throw new IllegalStateException("User is not authenticated");
        }
        String keycloakId=authentication.getName();
        if(keycloakId==null || keycloakId.isBlank()){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Missing authenticated user");
        }
        return keycloakId;

    }

}
