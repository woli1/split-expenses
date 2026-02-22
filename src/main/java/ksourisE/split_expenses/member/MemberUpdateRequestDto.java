package ksourisE.split_expenses.member;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter

public class MemberUpdateRequestDto {


    @Email
    @Size(max = 255)
    private String email;


    private String password;


    @Size(max = 255)
    private String firstName;

    @Size(max = 255)
    private String lastName;






}
