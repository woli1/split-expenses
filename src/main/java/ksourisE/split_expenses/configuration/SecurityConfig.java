package ksourisE.split_expenses.configuration;


import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity

public class SecurityConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception{

        var jwtAuthConverter=new JwtAuthenticationConverter();

        jwtAuthConverter.setJwtGrantedAuthoritiesConverter(new KeycloakRealmRoleConverter());


        http.csrf(csrf->csrf.disable()).
                authorizeHttpRequests(authorize->authorize.requestMatchers("/api/member/create").permitAll()
                        .anyRequest().authenticated()
                )
                // JWT filter
        .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> {}));

        return http.build();


    }




}
