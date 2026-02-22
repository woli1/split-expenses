package ksourisE.split_expenses.configuration;

import org.keycloak.OAuth2Constants;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.admin.client.KeycloakBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class KeycloakAdminConfig {
    @Value("${keycloak.admin.base-url}")
    private String serverurl;
    @Value("${keycloak.admin.admin-realm}")
    private String realm;
    @Value("${keycloak.admin.client-id}")
    private String clientId;
    @Value("${keycloak.admin.client-secret}")
    private String clientSecret;



    @Bean
    public Keycloak keycloakAdminClient(){
        return KeycloakBuilder.builder()
                .clientId(clientId)
                .clientSecret(clientSecret)
                .realm(realm)
                .serverUrl(serverurl)
                .grantType(OAuth2Constants.CLIENT_CREDENTIALS)
                .build();


    }


}
