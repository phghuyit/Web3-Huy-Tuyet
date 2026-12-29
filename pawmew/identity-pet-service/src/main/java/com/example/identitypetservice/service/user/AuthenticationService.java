package com.example.identitypetservice.service.user;

import com.example.identitypetservice.dto.request.auth.AuthenticationRequest;
import com.example.identitypetservice.dto.request.auth.IntrospectRequest;
import com.example.identitypetservice.dto.response.auth.IntrospectResponse;
import com.example.identitypetservice.dto.response.user.AuthenticationResponse;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.user.UserRepository;
import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.text.ParseException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.StringJoiner;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthenticationService {

    UserRepository userRepository;
    @NonFinal
    @org.springframework.beans.factory.annotation.Value("${jwt.signer-key}")
    protected String SIGNER_KEY;
    PasswordEncoder passwordEncoder ;

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        var user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if(!user.getStatus().name().equals(UserStatus.ACTIVE.name()))
            throw new AppException(ErrorCode.USER_INACTIVE);
        boolean authenticated=passwordEncoder.matches(request.getPassword(), user.getPasswordHash());
        if(!authenticated) throw new AppException(ErrorCode.UNAUTHENTICATED);
        var token= generateToken(user);
        return AuthenticationResponse.builder().token(token).authenticated(true).build();
    }

    public IntrospectResponse introspect(IntrospectRequest request){
        var token = request.getToken();
        try{

            JWSVerifier jwsVerifier=new MACVerifier(SIGNER_KEY.getBytes());
            SignedJWT signedJWT=SignedJWT.parse(token);
            Date expTime= signedJWT.getJWTClaimsSet().getExpirationTime();

            return IntrospectResponse.builder()
                    .valid(signedJWT.verify(jwsVerifier)
                            && expTime!=null
                            && expTime.after(new Date()))
                    .build();

        } catch (JOSEException e) {
            throw new AppException(ErrorCode.TOKEN_VERIFIER_INIT_FAILED, e);
        } catch (ParseException ex) {
            throw new AppException(ErrorCode.TOKEN_INVALID, ex);
        }

    }

    private String generateToken(User user){
        JWSHeader header=new JWSHeader(JWSAlgorithm.HS512);

        JWTClaimsSet jwtClaimsSet = new JWTClaimsSet.Builder()
                .subject(user.getId())
                .issuer("pawmew.com")
                .issueTime(new Date()).expirationTime(Date.from(Instant.now().plus(1, ChronoUnit.DAYS)))
                .claim("scope",buildScope(user))
                .build();
        Payload payload = new Payload(jwtClaimsSet.toJSONObject());

        JWSObject jwsObject=new JWSObject(header,payload);

        try{
            jwsObject.sign(new MACSigner(SIGNER_KEY.getBytes()));
            return jwsObject.serialize();
        } catch (JOSEException e) {
            throw new AppException(ErrorCode.TOKEN_GENERATION_FAILED, e);
        }

    }

    private String buildScope(User user){
        StringJoiner stringJoiner=new StringJoiner(" ");
        if(!CollectionUtils.isEmpty(user.getRoles())){
            for(var role: user.getRoles()){
                stringJoiner.add(role.getName());
            }
        }
        return stringJoiner.toString();
    }
}
