
using FleetControl.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FleetControl.Api.Infrastructure.Data.Configurations;

public class AuditoriaViagemConfiguration
    : IEntityTypeConfiguration<AuditoriaViagem>
{
    public void Configure(EntityTypeBuilder<AuditoriaViagem> entity)
    {
        entity.ToTable("auditoria_viagem");

        entity.HasKey(e => e.Id);

        entity.Property(e => e.Id)
            .HasColumnName("id");

        entity.Property(e => e.ViagemId)
            .HasColumnName("viagem_id")
            .IsRequired();

        entity.Property(e => e.Acao)
            .HasColumnName("acao")
            .HasMaxLength(30)
            .IsRequired();

        entity.Property(e => e.Usuario)
            .HasColumnName("usuario")
            .HasMaxLength(150)
            .IsRequired();

        entity.Property(e => e.DadosAnteriores)
            .HasColumnName("dados_anteriores")
            .HasColumnType("jsonb");

        entity.Property(e => e.DadosNovos)
            .HasColumnName("dados_novos")
            .HasColumnType("jsonb");

        entity.Property(e => e.Justificativa)
            .HasColumnName("justificativa")
            .HasColumnType("text");

        entity.Property(e => e.CriadoEm)
            .HasColumnName("criado_em")
            .HasDefaultValueSql("NOW()")
            .IsRequired();

        entity.HasIndex(e => new
        {
            e.ViagemId,
            e.CriadoEm
        });

        entity.HasOne(e => e.Viagem)
            .WithMany()
            .HasForeignKey(e => e.ViagemId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
