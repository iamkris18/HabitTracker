package com.krishna.habit_tracker.security;


import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

import java.util.function.Function;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration
public class SpringSecurityConfiguration {
    //LDAP or Database for users, will use in memeory

//    InMemoryUserDetailsManager

    @Bean
    public InMemoryUserDetailsManager createUserDetails(){
        Function<@Nullable String, @Nullable String> passwordEncoder
                = input -> passwordEncoder().encode(input);

        UserDetails userDetails = User
                .builder()
                .passwordEncoder(passwordEncoder)
                .username("krishna")
                .password("Test@123")
                .roles("USER", "ADMIN")
                .build();
        return new InMemoryUserDetailsManager(userDetails);
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }

    //All url are protected
    //a login form is show for unautherised request

    //CSRF disable ->
    //Frames ->enable

//    @Bean
//    public SecurityFilterChain filterChain(HttpSecurity http){
//        http.authorizeHttpRequests(
//                auth -> auth.anyRequest().authenticated()
//        );
//        http
//                .httpBasic(Customizer.withDefaults())
//                .formLogin(AbstractHttpConfigurer::disable);
////        http.formLogin(withDefaults());
//
//        http.sessionManagement(
//                session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
//        );
//        http
//                .csrf(csrf -> csrf.disable())
//                .cors(cors ->{})
//                .headers(headers -> headers
//                        .frameOptions(frameOptions -> frameOptions.disable())
//                );
//
//        return http.build();
//
//    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                .authorizeHttpRequests(auth -> auth
                        .anyRequest().permitAll()
                )
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .headers(headers -> headers
                        .frameOptions(frameOptions -> frameOptions.disable())
                );

        return http.build();
    }
}
