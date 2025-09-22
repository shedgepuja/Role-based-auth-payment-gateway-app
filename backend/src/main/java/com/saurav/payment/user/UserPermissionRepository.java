package com.saurav.payment.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPermissionRepository extends JpaRepository<UserPermission, Long> {
    
    List<UserPermission> findByUserId(Long userId);
    
    List<UserPermission> findByUserAndGranted(User user, Boolean granted);
    
    @Query("SELECT up.permission FROM UserPermission up WHERE up.user.id = :userId AND up.granted = true")
    List<Permission> findGrantedPermissionsByUserId(@Param("userId") Long userId);
    
    Optional<UserPermission> findByUserIdAndPermission(Long userId, Permission permission);
    
    @Query("SELECT CASE WHEN COUNT(up) > 0 THEN true ELSE false END FROM UserPermission up " +
           "WHERE up.user.id = :userId AND up.permission = :permission AND up.granted = true")
    boolean hasPermission(@Param("userId") Long userId, @Param("permission") Permission permission);
    
    void deleteByUserId(Long userId);
}
