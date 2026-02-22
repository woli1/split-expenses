package ksourisE.split_expenses.member;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class MemberRequestDto {

    @NotBlank
    @Email
    @Size(max = 255)
    private String email;

    @NotBlank
    private String password;

    @NotBlank
    @Size(max = 255)
    private String firstName;


    @NotBlank
    @Size(max = 255)
    private String lastName;







}
