package com.haltportal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class HaltPortalApplication {
    public static void main(String[] args) {
        SpringApplication.run(HaltPortalApplication.class, args);
    }
}