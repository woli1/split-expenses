package ksourisE.split_expenses.keycloak;

import lombok.RequiredArgsConstructor;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.representations.idm.RoleRepresentation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
@RequiredArgsConstructor

public class KeycloakRoleService {
    private final Keycloak keycloak;


    @Value("${keycloak.target-realm}")
    private String targetRealm;



    public void assingRoleToUser(String userId,String roleName){

        RoleRepresentation role =keycloak.realm(targetRealm).roles().get(roleName).toRepresentation();
        keycloak.realm(targetRealm).users().get(userId).roles().realmLevel().add(List.of(role));

    }
}
