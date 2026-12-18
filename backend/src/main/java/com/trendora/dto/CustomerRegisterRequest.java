
package com.trendora.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerRegisterRequest(

        @NotBlank(message = "Name is required") @Size(max = 100) String name,

        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") @Size(max = 150) String email,

        @NotBlank(message = "Phone number is required") @Size(min = 10, max = 20) String phone,

        @NotBlank(message = "Password is required") @Size(min = 8, max = 72) String password

) {
}
