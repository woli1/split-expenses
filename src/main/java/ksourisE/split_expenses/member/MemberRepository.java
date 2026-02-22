package ksourisE.split_expenses.member;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MemberRepository extends JpaRepository<Member, UUID> {

    public Optional<Member> findByKeycloakId(String keycloakId);
    public Member findMemberById(UUID id);

}
