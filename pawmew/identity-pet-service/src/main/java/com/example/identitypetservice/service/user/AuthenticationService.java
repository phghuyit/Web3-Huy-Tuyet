package com.example.identitypetservice.service.user;

import com.example.identitypetservice.dto.request.auth.IntrospectRequest;
import com.example.identitypetservice.dto.request.auth.AuthenticationRequest;
import com.example.identitypetservice.dto.response.auth.IntrospectResponse;
import com.example.identitypetservice.dto.response.user.AuthenticationResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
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
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.text.ParseException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthenticationService {

    UserRepository userRepository;
    @NonFinal
    @org.springframework.beans.factory.annotation.Value("${jwt.signer-key}")
    protected String SIGNER_KEY;
    PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(10);

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        var user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));


        boolean authenticated=passwordEncoder.matches(request.getPassword(), user.getPasswordHash());
        if(!authenticated) throw new AppException(ErrorCode.UNAUTHENTICATED);
        var token= generateToken(user.getId());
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
            throw new RuntimeException("Khoi tao khoa xac thuc that bai",e);
        } catch (ParseException ex) {
            throw new RuntimeException("Parse token that bai.",ex);
        }

    }

    private String generateToken(String userUuid){
        JWSHeader header=new JWSHeader(JWSAlgorithm.HS512);

        JWTClaimsSet jwtClaimsSet = new JWTClaimsSet.Builder()
                .subject(userUuid)
                .issuer("pawmew.com")
                .issueTime(new Date()).expirationTime(Date.from(Instant.now().plus(1, ChronoUnit.DAYS)))
                .claim("CustomClaim","custom")
                .build();
        Payload payload = new Payload(jwtClaimsSet.toJSONObject());

        JWSObject jwsObject=new JWSObject(header,payload);

        try{
            jwsObject.sign(new MACSigner(SIGNER_KEY.getBytes()));
            return jwsObject.serialize();
        } catch (JOSEException e) {
            throw new RuntimeException("Tao token that bai",e);
        }

    }
}
