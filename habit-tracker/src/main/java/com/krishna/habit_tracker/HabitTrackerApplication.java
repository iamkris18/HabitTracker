package com.krishna.habit_tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
public class HabitTrackerApplication {

	public static void main(String[] args) {
		SpringApplication.run(HabitTrackerApplication.class, args);
	}

	//Cross Origin Requests
	//Allow all requests only from http://localhost:4200

	@Bean
	public WebMvcConfigurer corsConfigurer(){
		return new WebMvcConfigurer(){
			 public void addCorsMappings(CorsRegistry registry) {
				 registry.addMapping("/**")
						 .allowedMethods("*")
						 .allowedOrigins("http://localhost:4200");
			}
		};
	}
}
