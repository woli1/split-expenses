package ksourisE.split_expenses.keycloak;

import jakarta.ws.rs.core.Response;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.admin.client.resource.UsersResource;
import org.keycloak.representations.idm.CredentialRepresentation;
import org.keycloak.representations.idm.UserRepresentation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClientAdminService {
    private final Keycloak keycloak;
    private final KeycloakRoleService keycloakRoleService;
    @Value("${keycloak.target-realm}")
    private String targetRealm;

    private UsersResource usersResource(){
        return keycloak.realm(targetRealm).users();
    }

    public String createUser(String firstName,String lastName,String userName,String email, String password,String role){

        log.info("creating keycoak user :{}",userName);

        UserRepresentation userRepresentation=new UserRepresentation();
        userRepresentation.setUsername(userName);
        userRepresentation.setEmail(email);
        userRepresentation.setFirstName(firstName);
        userRepresentation.setLastName(lastName);
        userRepresentation.setEnabled(true);//active de compte utilisateur ,false->user can't login
        userRepresentation.setEmailVerified(false);


        try(Response response=usersResource().create(userRepresentation)) {

            if (response.getStatus() != 201) {
                log.error("Failed to create user {}", response.getStatusInfo());
                throw new RuntimeException("Failed to create user" + response.getStatusInfo());
            }
            String keycloakId = response.getLocation().getPath().replaceAll(".*/([^/]+)$", "$1");
            CredentialRepresentation credentialRepresentation=new CredentialRepresentation();
            credentialRepresentation.setValue(password);
            credentialRepresentation.setTemporary(false);
            credentialRepresentation.setType(CredentialRepresentation.PASSWORD);

            usersResource().get(keycloakId).resetPassword(credentialRepresentation);

            keycloakRoleService.assingRoleToUser(keycloakId,role);

            return keycloakId;
        }








    }

    public UserRepresentation getUserById(String keycloakId){
        return usersResource().get(keycloakId).toRepresentation();
    }
    public void deleteUserById(String keycloakId){
        usersResource().get(keycloakId).remove();
    }
    public List<UserRepresentation> getAllUsers() {
        return usersResource().list();
    }



    public void updateUser(String keycloakUserId,String email,String firstName,String lastName){
        UserRepresentation user =usersResource().get(keycloakUserId).toRepresentation();
        if(email!=null && !email.isBlank()){
            user.setEmail(email);
            user.setEmailVerified(false);

        }
        if(firstName!=null && !firstName.isEmpty()){
            user.setFirstName(firstName);
        }
        if(lastName!=null && !lastName.isEmpty()){
            user.setLastName(lastName);
        }


        usersResource().get(keycloakUserId).update(user);
    }



}
