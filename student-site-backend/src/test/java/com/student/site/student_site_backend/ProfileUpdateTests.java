package com.student.site.student_site_backend;
import com.student.site.student_site_backend.entity.User;
import com.student.site.student_site_backend.repository.UserRepository;
import com.student.site.student_site_backend.service.UserService;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import java.util.Optional;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
class ProfileUpdateTests {
 @Test void updatesOnlyNames(){UserRepository repo=mock(UserRepository.class); User u=new User();u.setEmail("student@example.com");u.setPasswordHash("unchanged");when(repo.findByEmail(u.getEmail())).thenReturn(Optional.of(u));when(repo.save(u)).thenReturn(u);var result=new UserService(repo).updateProfile(u.getEmail()," Jane "," Doe ");assertEquals("Jane",result.getFirstName());assertEquals("Doe",result.getLastName());assertEquals("unchanged",u.getPasswordHash());assertEquals("student@example.com",u.getEmail());}
 @Test void rejectsInactiveAccount(){UserRepository repo=mock(UserRepository.class);User u=new User();u.setIsActive(false);when(repo.findByEmail("student@example.com")).thenReturn(Optional.of(u));assertThrows(ResourceNotFoundException.class,()->new UserService(repo).updateProfile("student@example.com","Jane","Doe"));verify(repo,never()).save(any());}
}
